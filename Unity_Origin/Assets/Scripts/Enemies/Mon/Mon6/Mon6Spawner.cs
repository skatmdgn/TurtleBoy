using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class Mon6Spawner : MonoBehaviour
{
    //1-2-1-2 3-2-3-2
    //2-1-2-1 2-3-2-3

    private char last;

    private int udlrIndex;
    private float timer = 3f;

    private List<char> udlr = new List<char>();
    private List<int> sequence = new List<int>();

    private Mon6Pattern mon6;
    public MapScroll map;

    private void Start()
    {
        mon6 = GetComponent<Mon6Pattern>();

        udlrListSet();
        switch (Random.Range(0, 2))
        {
            case 0:
                sequence.Add(1);
                sequence.Add(2);
                sequence.Add(1);
                sequence.Add(2);
                sequence.Add(3);
                sequence.Add(2);
                sequence.Add(3);
                sequence.Add(2);
                break;
            case 1:
                sequence.Add(2);
                sequence.Add(1);
                sequence.Add(2);
                sequence.Add(1);
                sequence.Add(2);
                sequence.Add(3);
                sequence.Add(2);
                sequence.Add(3);
                break;
        }
        sequenceSet(udlrIndex);
    }

    private void Update()
    {
        if (!Setting.set.onPause)
        {
            if (Setting.set.endMon)
            {
                if (sequence.Count == 0)
                {
                    map.endMon = true;
                    gameObject.SetActive(false);
                    return;
                }

                Setting.set.endMon = false;
                StartCoroutine(OnSpawn());
            }
        }
    }

    private void udlrListSet()
    {
        udlr.Add('u');
        udlr.Add('d');
        udlr.Add('l');
        udlr.Add('r');
    }

    private IEnumerator OnSpawn()
    {
        while (timer > 0)
        {
            if (!Setting.set.onPause)
                timer -= Time.deltaTime;

            yield return null;
        }

        if (udlr.Count == 0)
            udlrListSet();

        udlrIndex = Random.Range(0, udlr.Count);

        while (last == udlr[udlrIndex])
            udlrIndex = Random.Range(0, udlr.Count);

        mon6.PatternSet(sequence[0], udlr[udlrIndex]);

        last = udlr[udlrIndex];
        udlr.RemoveAt(udlrIndex);
        sequence.RemoveAt(0);

        timer = Random.Range(1.5f, 2f);

        if (sequence.Count == 4)
            timer = 2.5f;
    }

    private void sequenceSet(int index)
    {
        for (int i = 0; i < 4; ++i) //4 or 8
        {
            index = Random.Range(1, 4);

            while (index == sequence[sequence.Count - 1])
                index = Random.Range(1, 4);

            sequence.Add(index);
        }
    }
}